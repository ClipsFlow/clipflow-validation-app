using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ClipFlow.API.Data;
using ClipFlow.API.DTOs;
using ClipFlow.API.Models;

namespace ClipFlow.API.Controllers;

[ApiController]
[Route("api/channels")]
[Authorize]
public class ChannelsController(AppDbContext db, IConfiguration config) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    [HttpGet]
    public IActionResult GetChannels()
    {
        var channels = db.Channels
            .Where(c => c.UserId == CurrentUserId)
            .Select(c => MapToDto(c))
            .ToList();
        return Ok(channels);
    }

    [HttpGet("{id}")]
    public IActionResult GetChannel(Guid id)
    {
        var ch = db.Channels.FirstOrDefault(c => c.Id == id && c.UserId == CurrentUserId);
        if (ch == null) return NotFound();
        return Ok(MapToDto(ch));
    }

    // Initiate OAuth for a platform
    [HttpGet("oauth/init/{platform}")]
    public IActionResult InitOAuth(string platform)
    {
        var state = Guid.NewGuid().ToString("N");
        var redirectUri = $"{Request.Scheme}://{Request.Host}/oauth/callback";

        string authUrl = platform.ToLower() switch
        {
            "youtube" => BuildYouTubeAuthUrl(state, redirectUri),
            "tiktok"  => BuildTikTokAuthUrl(state, redirectUri),
            "instagram" => BuildInstagramAuthUrl(state, redirectUri),
            _ => throw new ArgumentException("Invalid platform")
        };

        return Ok(new OAuthInitResponse(authUrl, state));
    }

    // Called by frontend after OAuth redirect
    [HttpPost("oauth/callback")]
    public async Task<IActionResult> OAuthCallback([FromBody] OAuthCallbackRequest req)
    {
        // In production: exchange code for tokens via the platform's token endpoint
        // For demo: simulate a successful connection
        var platform = Enum.Parse<Platform>(req.Platform, ignoreCase: true);

        var channelName = platform switch
        {
            Platform.YouTube  => "My YouTube Channel",
            Platform.TikTok   => "@my_tiktok_handle",
            Platform.Instagram => "@my_instagram",
            _ => "Channel"
        };

        var channel = new Channel
        {
            UserId = CurrentUserId,
            Platform = platform,
            Name = channelName,
            ExternalId = $"ext_{Guid.NewGuid():N[..8]}",
            AccessToken = $"demo_access_{Guid.NewGuid():N}",
            RefreshToken = $"demo_refresh_{Guid.NewGuid():N}",
            TokenExpiresAt = DateTime.UtcNow.AddHours(1),
            Status = ChannelStatus.Active,
            ConnectedAt = DateTime.UtcNow
        };

        db.Channels.Add(channel);
        await db.SaveChangesAsync();

        return Ok(new ConnectChannelResponse(true, "Channel connected successfully", MapToDto(channel)));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Disconnect(Guid id)
    {
        var ch = db.Channels.FirstOrDefault(c => c.Id == id && c.UserId == CurrentUserId);
        if (ch == null) return NotFound();
        db.Channels.Remove(ch);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private string BuildYouTubeAuthUrl(string state, string redirectUri)
    {
        var clientId = config["OAuth:YouTube:ClientId"] ?? "YOUR_YOUTUBE_CLIENT_ID";
        var scope = Uri.EscapeDataString("https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly");
        return $"https://accounts.google.com/o/oauth2/v2/auth?client_id={clientId}&redirect_uri={Uri.EscapeDataString(redirectUri)}&response_type=code&scope={scope}&state={state}&access_type=offline&prompt=consent";
    }

    private string BuildTikTokAuthUrl(string state, string redirectUri)
    {
        var clientKey = config["OAuth:TikTok:ClientKey"] ?? "YOUR_TIKTOK_CLIENT_KEY";
        var scope = Uri.EscapeDataString("user.info.basic,video.publish,video.upload");
        return $"https://www.tiktok.com/v2/auth/authorize?client_key={clientKey}&redirect_uri={Uri.EscapeDataString(redirectUri)}&response_type=code&scope={scope}&state={state}";
    }

    private string BuildInstagramAuthUrl(string state, string redirectUri)
    {
        var clientId = config["OAuth:Instagram:ClientId"] ?? "YOUR_INSTAGRAM_CLIENT_ID";
        return $"https://api.instagram.com/oauth/authorize?client_id={clientId}&redirect_uri={Uri.EscapeDataString(redirectUri)}&scope=instagram_basic,instagram_content_publish&response_type=code&state={state}";
    }

    private static ChannelDto MapToDto(Channel c) =>
        new(c.Id, c.Platform.ToString(), c.Name, c.ExternalId, c.Status.ToString(), c.ConnectedAt);
}
