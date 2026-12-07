using Microsoft.AspNetCore.HttpOverrides;

namespace FootballTvPlanner.Common.Infrastructure;

public class ForwardedHeadersSettings
{
    public static string SectionName { get; } = "ForwardedHeaders";

    public string ForwardedForHeaderName { get; set; } =
        ForwardedHeadersDefaults.XForwardedForHeaderName;
}
