using System.Reflection;

namespace FootballTvPlanner.Server.Common.Email;

public static class EmailExtensions
{
    public static IHostApplicationBuilder AddEmailServices(
        this IHostApplicationBuilder builder,
        string connectionName,
        Assembly templatesAssembly
    )
    {
        var connectionString = builder.Configuration.GetConnectionString(connectionName);

        builder
            .Services.AddOptions<EmailSettings>()
            .Bind(builder.Configuration.GetRequiredSection(EmailSettings.SectionName))
            .PostConfigure(settings =>
            {
                if (connectionString is not null)
                {
                    settings.ParseConnectionString(connectionString);
                }
            });

        builder.Services.AddSingleton(new EmailTemplateRenderer(templatesAssembly));
        builder.Services.AddSingleton<EmailMetrics>();
        builder.Services.AddSingleton<EmailRateLimiter>();
        builder.Services.AddScoped<IEmailService, EmailService>();

        MailKit.Telemetry.SmtpClient.Configure();

        builder
            .Services.AddOpenTelemetry()
            .WithTracing(tracing =>
                tracing.AddSource(MailKit.Telemetry.SmtpClient.ActivitySourceName)
            )
            .WithMetrics(metrics =>
                metrics
                    .AddMeter(MailKit.Telemetry.SmtpClient.MeterName)
                    .AddMeter(EmailMetrics.MeterName)
            );

        return builder;
    }
}
