using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FootballTvPlanner.Data.Migrations;

/// <inheritdoc />
public partial class _20261220085609_SimplifyFixtureExternalId : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(
            """
            UPDATE "Fixtures"
            SET "ExternalId" = substr("ExternalId", length("Source") + 2)
            WHERE starts_with("ExternalId", lower("Source") || '-');

            UPDATE "Fixtures"
            SET "Source" = lower("Source");
            """
        );

        migrationBuilder.AlterColumn<string>(
            name: "Source",
            table: "Fixtures",
            type: "character varying(50)",
            maxLength: 50,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "text"
        );

        migrationBuilder.AlterColumn<string>(
            name: "ExternalId",
            table: "Fixtures",
            type: "character varying(200)",
            maxLength: 200,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "text"
        );
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<string>(
            name: "Source",
            table: "Fixtures",
            type: "text",
            nullable: false,
            oldClrType: typeof(string),
            oldType: "character varying(50)",
            oldMaxLength: 50
        );

        migrationBuilder.AlterColumn<string>(
            name: "ExternalId",
            table: "Fixtures",
            type: "text",
            nullable: false,
            oldClrType: typeof(string),
            oldType: "character varying(200)",
            oldMaxLength: 200
        );

        migrationBuilder.Sql(
            """
            UPDATE "Fixtures"
            SET "Source" = initcap("Source"),
                "ExternalId" = lower("Source") || '-' || "ExternalId";
            """
        );
    }
}
