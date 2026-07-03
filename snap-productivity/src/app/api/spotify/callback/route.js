import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const client_id = process.env.SPOTIFY_CLIENT_ID;
  const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
  const origin = new URL(req.url).origin;
  const redirect_uri = `${origin}/api/spotify/callback`;

  if (error) {
    console.error("Spotify Auth Error:", error);
    return NextResponse.redirect(new URL("/dashboard/connected?spotify_error=auth_denied", req.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/dashboard/connected?spotify_error=no_code", req.url));
  }

  try {
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(client_id + ":" + client_secret).toString("base64"),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri,
      }),
    });

    const data = await tokenResponse.json();

    if (data.error) {
      console.error("Spotify Token Error:", data.error_description || data.error);
      return NextResponse.redirect(new URL(`/dashboard/connected?spotify_error=${data.error}`, req.url));
    }

    // Redirect back to connected identities with tokens
    const redirectUrl = new URL("/dashboard/connected", req.url);
    redirectUrl.searchParams.set("spotify_connected", "true");
    redirectUrl.searchParams.set("access_token", data.access_token);
    if (data.refresh_token) {
      redirectUrl.searchParams.set("refresh_token", data.refresh_token);
    }
    redirectUrl.searchParams.set("expires_in", data.expires_in);

    return NextResponse.redirect(redirectUrl);
  } catch (err) {
    console.error("Spotify Callback Exception:", err);
    return NextResponse.redirect(new URL("/dashboard/connected?spotify_error=exception", req.url));
  }
}
