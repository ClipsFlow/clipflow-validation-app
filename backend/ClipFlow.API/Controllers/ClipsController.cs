using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ClipFlow.API.Data;
using ClipFlow.API.DTOs;
using ClipFlow.API.Models;
using ClipFlow.API.Services;

namespace ClipFlow.API.Controllers;

[ApiController]
[Route("api/clips")]
[Authorize]
public class ClipsController(AppDbContext db, IUploadService uploadService) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

    [HttpGet]
    public IActionResult GetClips([FromQuery] Guid? channelId, [FromQuery] string? status)
    {
        var userChannelIds = db.Channels
            .Where(c => c.UserId == CurrentUserId)
            .Select(c => c.Id)
            .ToHashSet();

        var query = db.Clips.Where(c => userChannelIds.Contains(c.ChannelId));

        if (channelId.HasValue)
            query = query.Where(c => c.ChannelId == channelId.Value);

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<ClipStatus>(status, true, out var s))
            query = query.Where(c => c.Status == s);

        return Ok(query.OrderByDescending(c => c.CreatedAt).Select(MapToDto).ToList());
    }

    [HttpGet("{id}")]
    public IActionResult GetClip(Guid id)
    {
        var userChannelIds = db.Channels.Where(c => c.UserId == CurrentUserId).Select(c => c.Id).ToHashSet();
        var clip = db.Clips.FirstOrDefault(c => c.Id == id && userChannelIds.Contains(c.ChannelId));
        if (clip == null) return NotFound();
        return Ok(MapToDto(clip));
    }

    [HttpPost]
    public async Task<IActionResult> CreateClip([FromBody] CreateClipRequest req)
    {
        var channel = db.Channels.FirstOrDefault(c => c.Id == req.ChannelId && c.UserId == CurrentUserId);
        if (channel == null) return BadRequest(new { message = "Channel not found" });

        var clip = new Clip
        {
            ChannelId = req.ChannelId,
            Title = req.Title,
            Description = req.Description,
            Tags = req.Tags,
            SourceVideoUrl = req.SourceVideoUrl,
            DurationSeconds = req.DurationSeconds,
            ThumbnailUrl = $"https://picsum.photos/seed/{Guid.NewGuid()}/320/180",
            Status = ClipStatus.Pending
        };

        db.Clips.Add(clip);
        await db.SaveChangesAsync();

        // Simulate async processing
        _ = Task.Run(async () =>
        {
            await Task.Delay(3000);
            clip.Status = ClipStatus.Ready;
            clip.ClipFileUrl = $"https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4";
            await db.SaveChangesAsync();
        });

        return CreatedAtAction(nameof(GetClip), new { id = clip.Id }, MapToDto(clip));
    }

    [HttpPost("{id}/publish")]
    public async Task<IActionResult> PublishClip(Guid id, [FromBody] PublishClipRequest req)
    {
        var userChannelIds = db.Channels.Where(c => c.UserId == CurrentUserId).Select(c => c.Id).ToHashSet();
        var clip = db.Clips.FirstOrDefault(c => c.Id == id && userChannelIds.Contains(c.ChannelId));
        if (clip == null) return NotFound();
        if (clip.Status != ClipStatus.Ready)
            return BadRequest(new { message = "Clip is not ready for publishing" });

        var channel = db.Channels.FirstOrDefault(c => c.Id == req.ChannelId);
        if (channel == null) return BadRequest(new { message = "Channel not found" });

        var job = await uploadService.StartUploadAsync(clip, channel);
        return Ok(MapJobToDto(job));
    }

    [HttpGet("{id}/jobs")]
    public IActionResult GetClipJobs(Guid id)
    {
        var jobs = db.UploadJobs
            .Where(j => j.ClipId == id)
            .OrderByDescending(j => j.CreatedAt)
            .Select(MapJobToDto)
            .ToList();
        return Ok(jobs);
    }

    [HttpGet("jobs/{jobId}/status")]
    public IActionResult GetJobStatus(Guid jobId)
    {
        var job = db.UploadJobs.FirstOrDefault(j => j.Id == jobId);
        if (job == null) return NotFound();
        return Ok(MapJobToDto(job));
    }

    private static ClipDto MapToDto(Clip c) =>
        new(c.Id, c.ChannelId, c.Title, c.Description, c.Tags,
            c.SourceVideoUrl, c.ClipFileUrl, c.ThumbnailUrl,
            c.DurationSeconds, c.Status.ToString(), c.ExternalVideoUrl,
            c.CreatedAt, c.PublishedAt);

    private static UploadJobDto MapJobToDto(UploadJob j) =>
        new(j.Id, j.ClipId, j.Platform.ToString(), j.Status.ToString(),
            j.ProgressMessage, j.ProgressPercent, j.CreatedAt, j.CompletedAt);
}
