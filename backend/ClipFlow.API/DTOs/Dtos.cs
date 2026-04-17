namespace ClipFlow.API.DTOs;

// Auth
public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, string Name, string Email, string? AvatarUrl);
public record RegisterRequest(string Name, string Email, string Password);

// Channels
public record ChannelDto(Guid Id, string Platform, string Name, string ExternalId, string Status, DateTime ConnectedAt);
public record ConnectChannelRequest(string Platform, string AuthCode, string RedirectUri);
public record ConnectChannelResponse(bool Success, string Message, ChannelDto? Channel);

// Clips
public record ClipDto(
    Guid Id, Guid ChannelId, string Title, string? Description, string? Tags,
    string SourceVideoUrl, string? ClipFileUrl, string? ThumbnailUrl,
    int DurationSeconds, string Status, string? ExternalVideoUrl, DateTime CreatedAt, DateTime? PublishedAt
);
public record CreateClipRequest(Guid ChannelId, string Title, string? Description, string? Tags, string SourceVideoUrl, int DurationSeconds);
public record PublishClipRequest(Guid ClipId, Guid ChannelId, string Title, string? Description, string? Tags);

// Upload Jobs
public record UploadJobDto(Guid Id, Guid ClipId, string Platform, string Status, string? ProgressMessage, int ProgressPercent, DateTime CreatedAt, DateTime? CompletedAt);

// Dashboard Stats
public record DashboardStats(
    int TotalChannels, int TotalClips, int PublishedClips, int PendingClips,
    int TikTokConnected, int YouTubeConnected, int InstagramConnected,
    List<RecentActivity> RecentActivity
);
public record RecentActivity(string Description, DateTime Timestamp, string Type);

// OAuth
public record OAuthInitResponse(string AuthUrl, string State);
public record OAuthCallbackRequest(string Code, string State, string Platform);
