using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Repositories;

public class Test500Repository : ITest500Repository
{
    private readonly KioskDbContext _context;

    public Test500Repository(KioskDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByEmailAsync(
        string email,
        CancellationToken cancellationToken = default)
    {
        var normalisedEmail = email.Trim().ToLowerInvariant();

        return await _context.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                user => user.Email == normalisedEmail,
                cancellationToken);
    }
}
