namespace FootballTvPlanner.FixtureSync.FixtureProviders;

public interface IFixtureProvider
{
    string Source { get; }

    Task<IReadOnlyList<ProviderFixture>> GetFixturesAsync(
        CancellationToken cancellationToken = default
    );
}
