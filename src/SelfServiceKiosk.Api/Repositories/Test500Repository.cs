using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Repositories;

public class Test500Repository : ITest500Repository
{
    public async Task<string> GetMessageAsync(int id)
    {
        await Task.Delay(10); // Simulate async database work
        return $"Message from repository for ID {id}.";
    }
}
