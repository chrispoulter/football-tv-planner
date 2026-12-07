using System.Reflection;
using Rebus.Config;
using Rebus.OpenTelemetry.Configuration;
using Rebus.Persistence.InMem;
using Rebus.Retry.Simple;
using Rebus.Transport.InMem;

namespace FootballTvPlanner.Common.Messaging;

public static class MessagingExtensions
{
    public static IHostApplicationBuilder AddMessaging(
        this IHostApplicationBuilder builder,
        Assembly handlersAssembly
    )
    {
        var inputQueueName = builder.Environment.ApplicationName;

        builder.Services.AddRebus(configure =>
            configure
                .Transport(t => t.UseInMemoryTransport(new InMemNetwork(), inputQueueName))
                .Timeouts(t => t.StoreInMemory())
                .Options(o =>
                {
                    o.RetryStrategy(maxDeliveryAttempts: 1, secondLevelRetriesEnabled: true);
                    o.SetWorkerShutdownTimeout(TimeSpan.FromSeconds(20));
                    o.EnableDiagnosticSources();
                })
        );

        builder.Services.AddRebusHandler<RetryMessageHandler>();
        builder.Services.AutoRegisterHandlersFromAssembly(handlersAssembly);

        builder
            .Services.AddOpenTelemetry()
            .WithTracing(tracing => tracing.AddRebusInstrumentation())
            .WithMetrics(metrics => metrics.AddRebusInstrumentation());

        return builder;
    }
}
