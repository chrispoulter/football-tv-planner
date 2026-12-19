namespace FootballTvPlanner.FixtureSync.FixtureProviders.Web;

public class WebSettings
{
    public static string SectionName { get; } = $"{FixtureSyncSettings.SectionName}:Web";

    public Uri Url { get; set; } = null!;
}
