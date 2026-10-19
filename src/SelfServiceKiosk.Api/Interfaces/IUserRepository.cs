using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

/// <summary>Data access for users. Services depend on this interface, not on EF Core.</summary>
public interface IUserRepository
{
    /// <summary>Finds an account by email address (case-insensitive), or returns null.</summary>
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);

    /// <summary>Finds an account by its user ID, or returns null.</summary>
    Task<User?> GetByIdAsync(int userId, CancellationToken cancellationToken = default);

    /// <summary>Adds a new user to the database.</summary>
    Task AddAsync(User user, CancellationToken cancellationToken = default);

    /// <summary>Updates an existing user in the database.</summary>
    Task UpdateAsync(User user, CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<User> Items, int TotalCount)> GetPagedUsersAsync(
    int page, int pageSize, string? searchTerm, CancellationToken cancellationToken = default);
}
