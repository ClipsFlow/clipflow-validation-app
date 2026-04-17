using ClipFlow.API.Data;
using ClipFlow.API.Models;

namespace ClipFlow.API.Services;

public interface IUploadService
{
    Task<UploadJob> StartUploadAsync(Clip clip, Channel channel);
}

public class UploadService(AppDbContext db, ILogger<UploadService> logger) : IUploadService
{
    public async Task<UploadJob> StartUploadAsync(Clip clip, Channel channel)
    {
        var job = new UploadJob
        {
            ClipId = clip.Id,
            ChannelId = channel.Id,
            Platform = channel.Platform,
            Status = ClipStatus.Processing,
            ProgressMessage = "Initializing upload...",
            ProgressPercent = 0
        };

        db.UploadJobs.Add(job);
        clip.Status = ClipStatus.Processing;
        await db.SaveChangesAsync();

        // Simulate async upload pipeline
        _ = Task.Run(async () => await SimulateUploadAsync(job, clip, channel));

        return job;
    }

    private async Task SimulateUploadAsync(UploadJob job, Clip clip, Channel channel)
    {
        try
        {
            var steps = channel.Platform switch
            {
                Platform.YouTube => GetYouTubeSteps(),
                Platform.TikTok  => GetTikTokSteps(),
                _                => GetGenericSteps()
            };

            foreach (var (message, percent, delay) in steps)
            {
                await Task.Delay(delay);
                job.ProgressMessage = message;
                job.ProgressPercent = percent;
                await db.SaveChangesAsync();
                logger.LogInformation("[{Platform}] {Message} ({Percent}%)", channel.Platform, message, percent);
            }

            // Finalize
            job.Status = ClipStatus.Published;
            job.ProgressPercent = 100;
            job.ProgressMessage = "Upload complete!";
            job.CompletedAt = DateTime.UtcNow;

            clip.Status = ClipStatus.Published;
            clip.PublishedAt = DateTime.UtcNow;
            clip.ExternalVideoId = $"vid_{Guid.NewGuid():N[..10]}";
            clip.ExternalVideoUrl = channel.Platform == Platform.YouTube
                ? $"https://youtu.be/{clip.ExternalVideoId}"
                : $"https://www.tiktok.com/@user/video/{clip.ExternalVideoId}";

            await db.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Upload failed for clip {ClipId}", clip.Id);
            job.Status = ClipStatus.Failed;
            job.ProgressMessage = $"Upload failed: {ex.Message}";
            clip.Status = ClipStatus.Failed;
            clip.ErrorMessage = ex.Message;
            await db.SaveChangesAsync();
        }
    }

    private static IEnumerable<(string, int, int)> GetYouTubeSteps() =>
    [
        ("Authenticating with YouTube API...", 5, 800),
        ("Validating video metadata...", 10, 600),
        ("Initializing resumable upload session...", 20, 1000),
        ("Uploading video file (0%)...", 30, 1200),
        ("Uploading video file (40%)...", 50, 1500),
        ("Uploading video file (80%)...", 70, 1200),
        ("Finalizing upload...", 85, 800),
        ("Setting title, description and tags...", 90, 600),
        ("Setting privacy to public...", 95, 500),
        ("Waiting for YouTube processing...", 98, 2000),
    ];

    private static IEnumerable<(string, int, int)> GetTikTokSteps() =>
    [
        ("Authenticating with TikTok API...", 5, 800),
        ("Checking creator permissions...", 15, 700),
        ("Initializing direct post upload...", 25, 900),
        ("Uploading video chunks (0%)...", 35, 1200),
        ("Uploading video chunks (50%)...", 60, 1500),
        ("Uploading video chunks (100%)...", 75, 1000),
        ("Setting caption and hashtags...", 85, 600),
        ("Submitting post...", 92, 800),
        ("Awaiting TikTok content review...", 97, 1500),
    ];

    private static IEnumerable<(string, int, int)> GetGenericSteps() =>
    [
        ("Preparing upload...", 10, 500),
        ("Uploading...", 50, 2000),
        ("Finalizing...", 90, 500),
    ];
}
