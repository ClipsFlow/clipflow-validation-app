namespace ClipFlow.API.Models;

public enum Platform { YouTube, TikTok, Instagram }
public enum ClipStatus { Pending, Processing, Ready, Published, Failed }
public enum ChannelStatus { Active, Inactive, Pending }

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string? AvatarUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<Channel> Channels { get; set; } = [];
}

public class Channel
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public Platform Platform { get; set; }
    public string Name { get; set; } = "";
    public string ExternalId { get; set; } = "";
    public string? AccessToken { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? TokenExpiresAt { get; set; }
    public ChannelStatus Status { get; set; } = ChannelStatus.Pending;
    public DateTime ConnectedAt { get; set; } = DateTime.UtcNow;
    public List<Clip> Clips { get; set; } = [];
}

public class Clip
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ChannelId { get; set; }
    public string Title { get; set; } = "";
    public string? Description { get; set; }
    public string? Tags { get; set; }
    public string SourceVideoUrl { get; set; } = "";
    public string? ClipFileUrl { get; set; }
    public string? ThumbnailUrl { get; set; }
    public int DurationSeconds { get; set; }
    public ClipStatus Status { get; set; } = ClipStatus.Pending;
    public string? ExternalVideoId { get; set; }
    public string? ExternalVideoUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PublishedAt { get; set; }
    public string? ErrorMessage { get; set; }
}

public class UploadJob
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ClipId { get; set; }
    public Guid ChannelId { get; set; }
    public Platform Platform { get; set; }
    public ClipStatus Status { get; set; } = ClipStatus.Pending;
    public string? ProgressMessage { get; set; }
    public int ProgressPercent { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}
