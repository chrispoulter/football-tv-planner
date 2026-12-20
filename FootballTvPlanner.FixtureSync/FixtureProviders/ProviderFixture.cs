namespace FootballTvPlanner.FixtureSync.FixtureProviders;

public record ProviderFixture(
    string ExternalId,
    string Competition,
    string HomeTeam,
    string AwayTeam,
    DateTimeOffset KickoffUtc,
    IReadOnlyList<string> Channels
);
