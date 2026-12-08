using DahabHostel.Application.Abstractions;
using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure.Persistence;

public sealed class EfSettingsStore(DahabHostelDbContext db) : ISettingsStore
{
    public async Task<IReadOnlyList<SiteSetting>> ListAsync(CancellationToken ct) =>
        await db.SiteSettings.AsNoTracking().OrderBy(setting => setting.Key).ToListAsync(ct);

    public async Task<SiteSetting> UpsertAsync(string key, string jsonValue, DateTimeOffset now, CancellationToken ct)
    {
        var setting = await db.SiteSettings.FirstOrDefaultAsync(row => row.Key == key, ct);

        if (setting is null)
        {
            setting = new SiteSetting { Key = key };
            db.SiteSettings.Add(setting);
        }

        setting.Value = jsonValue;
        setting.UpdatedAt = now;
        await db.SaveChangesAsync(ct);

        return setting;
    }
}
