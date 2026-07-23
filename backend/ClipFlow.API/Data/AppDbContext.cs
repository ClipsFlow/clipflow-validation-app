using Microsoft.EntityFrameworkCore;
using ClipFlow.API.Models;

namespace ClipFlow.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Channel> Channels => Set<Channel>();
    public DbSet<Clip> Clips => Set<Clip>();
    public DbSet<UploadJob> UploadJobs => Set<UploadJob>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>().HasKey(u => u.Id);
        modelBuilder.Entity<Channel>().HasKey(c => c.Id);
        modelBuilder.Entity<Clip>().HasKey(c => c.Id);
        modelBuilder.Entity<UploadJob>().HasKey(j => j.Id);
    }
}

public static class DataSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Users.Any()) return;

        var userId = Guid.NewGuid();
        var ytChannelId = Guid.NewGuid();
        var ttChannelId = Guid.NewGuid();

        db.Users.Add(new User
        {
            Id = userId,
            Name = "Demo Creator",
            Email = "demo@clipflow.app",
            AvatarUrl = "https://ui-avatars.com/api/?name=Demo+Creator&background=6366f1&color=fff"
        });

        db.Channels.AddRange(
            new Channel
            {
                Id = ytChannelId, UserId = userId,
                Platform = Platform.YouTube,
                Name = "My Gaming Channel",
                ExternalId = "UCxxxxxxxxxxxxx",
                Status = ChannelStatus.Active,
                ConnectedAt = DateTime.UtcNow.AddDays(-10)
            },
            new Channel
            {
                Id = ttChannelId, UserId = userId,
                Platform = Platform.TikTok,
                Name = "@mygamingclips",
                ExternalId = "7123456789",
                Status = ChannelStatus.Active,
                ConnectedAt = DateTime.UtcNow.AddDays(-5)
            }
        );

        db.Clips.AddRange(
            new Clip
            {
                Id = Guid.NewGuid(), ChannelId = ytChannelId,
                Title = "Epic Clutch Play - Top 5 Moments",
                Description = "Best moments from last night's stream!",
                Tags = "gaming,clips,highlights",
                SourceVideoUrl = "https://youtube.com/watch?v=example1",
                DurationSeconds = 47,
                Status = ClipStatus.Published,
                ExternalVideoId = "dQw4w9WgXcQ",
                ExternalVideoUrl = "https://youtu.be/dQw4w9WgXcQ",
                ThumbnailUrl = "https://picsum.photos/seed/clip1/320/180",
                CreatedAt = DateTime.UtcNow.AddHours(-2),
                PublishedAt = DateTime.UtcNow.AddHours(-1)
            },
            new Clip
            {
                Id = Guid.NewGuid(), ChannelId = ttChannelId,
                Title = "Insane 1v5 Comeback 🔥",
                Description = "Nobody believed but we did it",
                Tags = "gaming,viral,fyp",
                SourceVideoUrl = "https://youtube.com/watch?v=example2",
                DurationSeconds = 59,
                Status = ClipStatus.Ready,
                ThumbnailUrl = "https://picsum.photos/seed/clip2/320/180",
                CreatedAt = DateTime.UtcNow.AddMinutes(-30)
            },
            new Clip
            {
                Id = Guid.NewGuid(), ChannelId = ytChannelId,
                Title = "Stream Highlight - Funniest Moments",
                Description = "You won't believe what happened",
                Tags = "funny,gaming,stream",
                SourceVideoUrl = "https://twitch.tv/video/example3",
                DurationSeconds = 38,
                Status = ClipStatus.Processing,
                ThumbnailUrl = "https://picsum.photos/seed/clip3/320/180",
                CreatedAt = DateTime.UtcNow.AddMinutes(-5)
            }
        );

        db.SaveChanges();
    }
}
