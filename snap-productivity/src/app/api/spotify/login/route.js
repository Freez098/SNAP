import { NextResponse } from "next/server";

export async function GET(req) {
  const client_id = process.env.SPOTIFY_CLIENT_ID;
  const origin = new URL(req.url).origin;
  const redirect_uri = `${origin}/api/spotify/callback`;
  const scope = "user-read-currently-playing";

  if (!client_id) {
    return NextResponse.json({ error: "SPOTIFY_CLIENT_ID not configured in .env" }, { status: 500 });
  }

  const spotifyAuthUrl = new URL("https://accounts.spotify.com/authorize");
  spotifyAuthUrl.searchParams.set("client_id", client_id);
  spotifyAuthUrl.searchParams.set("response_type", "code");
  spotifyAuthUrl.searchParams.set("redirect_uri", redirect_uri);
  spotifyAuthUrl.searchParams.set("scope", scope);

  return NextResponse.redirect(spotifyAuthUrl);
}
