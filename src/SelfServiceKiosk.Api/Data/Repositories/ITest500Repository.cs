using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Repositories;

/// <summary>
/// Defines data access operations for the Test500 feature.
/// </summary>
public interface ITest500Repository
{
    Task<User?> GetByEmailAsync(
        string email,
        CancellationToken cancellationToken = default);
}
