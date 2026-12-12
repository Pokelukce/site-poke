type TwitchTokenResponse = {
  access_token: string;
  expires_in: number;
};

type TwitchStream = {
  id: string;
  user_login: string;
  user_name: string;
  game_name: string;
  title: string;
  viewer_count: number;
  started_at: string;
};

type TwitchStreamsResponse = {
  data: TwitchStream[];
};

type TwitchUser = {
  id: string;
  login: string;
  display_name: string;
};

type TwitchUsersResponse = {
  data: TwitchUser[];
};

type TwitchClip = {
  id: string;
  url: string;
  embed_url: string;
  broadcaster_name: string;
  creator_name: string;
  title: string;
  view_count: number;
  created_at: string;
  thumbnail_url: string;
  duration: number;
};

type TwitchClipsResponse = {
  data: TwitchClip[];
};

export type TwitchLiveStatus = {
  isConfigured: boolean;
  isLive: boolean;
  channelLogin: string;
  channelUrl: string;
  title?: string;
  gameName?: string;
  viewerCount?: number;
  startedAt?: string;
};

export type TwitchRecentClip = {
  id: string;
  url: string;
  title: string;
  creatorName: string;
  viewCount: number;
  createdAt: string;
  thumbnailUrl: string;
  duration: number;
};

export type TwitchClipOrder = "recentes" | "vistos";

let cachedToken: { value: string; expiresAt: number } | null = null;

function cleanChannelLogin(channelLogin: string) {
  return channelLogin.toLowerCase().trim().replace(/[^a-z0-9_]/g, "").slice(0, 25) || "pokeluktv";
}

async function getTwitchToken(clientId: string, clientSecret: string) {
  const now = Date.now();

  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.value;
  }

  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "client_credentials",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Twitch token request failed with status ${response.status}.`);
  }

  const data = (await response.json()) as TwitchTokenResponse;
  cachedToken = {
    value: data.access_token,
    expiresAt: now + data.expires_in * 1000,
  };

  return data.access_token;
}

async function getTwitchUserId(channelLogin: string, token: string, clientId: string) {
  const response = await fetch(
    `https://api.twitch.tv/helix/users?login=${encodeURIComponent(channelLogin)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Client-Id": clientId,
      },
      next: {
        revalidate: 3600,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Twitch user request failed with status ${response.status}.`);
  }

  const data = (await response.json()) as TwitchUsersResponse;
  return data.data[0]?.id;
}

export async function getTwitchLiveStatus(channelLoginInput: string): Promise<TwitchLiveStatus> {
  const channelLogin = cleanChannelLogin(channelLoginInput);
  const channelUrl = `https://www.twitch.tv/${channelLogin}`;
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {
      isConfigured: false,
      isLive: false,
      channelLogin,
      channelUrl,
    };
  }

  try {
    const token = await getTwitchToken(clientId, clientSecret);
    const response = await fetch(
      `https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(channelLogin)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Client-Id": clientId,
        },
        next: {
          revalidate: 60,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Twitch stream request failed with status ${response.status}.`);
    }

    const data = (await response.json()) as TwitchStreamsResponse;
    const stream = data.data[0];

    if (!stream) {
      return {
        isConfigured: true,
        isLive: false,
        channelLogin,
        channelUrl,
      };
    }

    return {
      isConfigured: true,
      isLive: true,
      channelLogin,
      channelUrl,
      title: stream.title,
      gameName: stream.game_name,
      viewerCount: stream.viewer_count,
      startedAt: stream.started_at,
    };
  } catch (error) {
    console.error("Could not load Twitch live status.", error);
    return {
      isConfigured: true,
      isLive: false,
      channelLogin,
      channelUrl,
    };
  }
}

export async function getTwitchRecentClips(
  channelLoginInput: string,
  order: TwitchClipOrder = "recentes",
): Promise<TwitchRecentClip[]> {
  const channelLogin = cleanChannelLogin(channelLoginInput);
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return [];
  }

  try {
    const token = await getTwitchToken(clientId, clientSecret);
    const broadcasterId = await getTwitchUserId(channelLogin, token, clientId);

    if (!broadcasterId) {
      return [];
    }

    const searchParams = new URLSearchParams({
      broadcaster_id: broadcasterId,
      first: "20",
    });

    if (order === "recentes") {
      const endedAt = new Date();
      const startedAt = new Date(endedAt);
      startedAt.setDate(startedAt.getDate() - 90);
      searchParams.set("started_at", startedAt.toISOString());
      searchParams.set("ended_at", endedAt.toISOString());
    }

    const response = await fetch(`https://api.twitch.tv/helix/clips?${searchParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Client-Id": clientId,
      },
      next: {
        revalidate: 300,
      },
    });

    if (!response.ok) {
      throw new Error(`Twitch clips request failed with status ${response.status}.`);
    }

    const data = (await response.json()) as TwitchClipsResponse;

    return data.data
      .map((clip) => ({
        id: clip.id,
        url: clip.url,
        title: clip.title,
        creatorName: clip.creator_name,
        viewCount: clip.view_count,
        createdAt: clip.created_at,
        thumbnailUrl: clip.thumbnail_url,
        duration: clip.duration,
      }))
      .sort((clipA, clipB) => {
        if (order === "vistos") {
          return clipB.viewCount - clipA.viewCount;
        }

        return new Date(clipB.createdAt).getTime() - new Date(clipA.createdAt).getTime();
      })
      .slice(0, 6);
  } catch (error) {
    console.error("Could not load Twitch clips.", error);
    return [];
  }
}
