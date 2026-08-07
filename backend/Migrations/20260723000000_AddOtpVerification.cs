using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AayamApi.Migrations
{
    /// <inheritdoc />
    public partial class AddOtpVerification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE TABLE IF NOT EXISTS `OtpVerifications` (
                    `Id` int NOT NULL AUTO_INCREMENT,
                    `Email` varchar(256) CHARACTER SET utf8mb4 NOT NULL,
                    `Purpose` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
                    `OtpHash` varchar(128) CHARACTER SET utf8mb4 NOT NULL,
                    `CreatedAt` datetime(6) NOT NULL,
                    `ExpiresAt` datetime(6) NOT NULL,
                    `IsUsed` tinyint(1) NOT NULL,
                    `IsVerified` tinyint(1) NOT NULL,
                    `VerifiedAt` datetime(6) NULL,
                    `AttemptCount` int NOT NULL,
                    CONSTRAINT `PK_OtpVerifications` PRIMARY KEY (`Id`)
                ) CHARACTER SET=utf8mb4;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OtpVerifications");
        }
    }
}
