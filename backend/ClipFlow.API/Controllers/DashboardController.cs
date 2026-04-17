using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ClipFlow.API.Data;
using ClipFlow.API.DTOs;
using ClipFlow.API.Models;

namespace ClipFlow.API.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController(AppDbContext db) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    [HttpGet("stats")]
    public IActionResult GetStats()
    {
        var channels = db.Channels.Where(c => c.UserId == CurrentUserId).ToList();
        var channelIds = channels.Select(c => c.Id).ToHashSet();
        var clips = db.Clips.Where(c => channelIds.Contains(c.ChannelId)).ToList();

        var recent = new List<RecentActivity>();

        foreach (var clip in clips.OrderByDescending(c => c.CreatedAt).Take(5))
        {
            var ch = channels.FirstOrDefault(c => c.Id == clip.ChannelId);
            var action = clip.Status switch
            {
                ClipStatus.Published => $"📤 Clip \"{clip.Title}\" published to {ch?.Name}",
                ClipStatus.Processing => $"⚙️ Processing clip \"{clip.Title}\"",
                ClipStatus.Ready => $"✅ Clip \"{clip.Title}\" is ready to publish",
                ClipStatus.Failed => $"❌ Failed to process \"{clip.Title}\"",
                _ => $"🎬 Clip \"{clip.Title}\" created"
            };
            recent.Add(new RecentActivity(action, clip.CreatedAt, clip.Status.ToString()));
        }

        return Ok(new DashboardStats(
            TotalChannels: channels.Count,
            TotalClips: clips.Count,
            PublishedClips: clips.Count(c => c.Status == ClipStatus.Published),
            PendingClips: clips.Count(c => c.Status is ClipStatus.Pending or ClipStatus.Processing),
            TikTokConnected: channels.Count(c => c.Platform == Platform.TikTok && c.Status == ChannelStatus.Active),
            YouTubeConnected: channels.Count(c => c.Platform == Platform.YouTube && c.Status == ChannelStatus.Active),
            InstagramConnected: channels.Count(c => c.Platform == Platform.Instagram && c.Status == ChannelStatus.Active),
            RecentActivity: recent
        ));
    }
}
