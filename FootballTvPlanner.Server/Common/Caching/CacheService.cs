using System.Diagnostics;
using Microsoft.Extensions.Caching.Hybrid;
using Microsoft.Extensions.Options;

namespace FootballTvPlanner.Server.Common.Caching;

public class CacheService : ICacheService
{
    private readonly HybridCache _cache;

    private readonly Dictionary<string, HybridCacheEntryOptions> _entryOptions;

    public CacheService(HybridCache cache, IOptions<CacheSettings> cacheSettings)
    {
        _cache = cache;

        _entryOptions = cacheSettings.Value.Policies.ToDictionary(
            policy => policy.Key,
            policy =>
            {
                var expiration = policy.Value.Expiration ?? cacheSettings.Value.Default.Expiration;

                return new HybridCacheEntryOptions
                {
                    Expiration = expiration,
                    LocalCacheExpiration = expiration,
                };
            },
            StringComparer.OrdinalIgnoreCase
        );
    }

    public ValueTask<T> GetOrCreateAsync<T>(
        string key,
        Func<CancellationToken, ValueTask<T>> factory,
        string? policyName = null,
        IEnumerable<string>? tags = null,
        CancellationToken cancellationToken = default
    )
    {
        var parentActivity = Activity.Current;

        return _cache.GetOrCreateAsync(
            key,
            (parentActivity, factory),
            static async (state, token) =>
            {
                Activity.Current ??= state.parentActivity;
                return await state.factory(token);
            },
            options: policyName is null ? null : _entryOptions.GetValueOrDefault(policyName),
            tags,
            cancellationToken
        );
    }
}
