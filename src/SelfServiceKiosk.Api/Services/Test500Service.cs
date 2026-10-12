using SelfServiceKiosk.Api.DTOs.Test500;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Services;

public class Test500Service : ITest500Service
{
    private readonly ITest500Repository _repository;

    public Test500Service(ITest500Repository repository)
    {
        _repository = repository;
    }

    public async Task<Test500ResponseDto> GetUserMessageAsync(int id)
    {
        var message = await _repository.GetMessageAsync(id);
        return new Test500ResponseDto { Id = id, Message = message };
    }

    public async Task<Test500ResponseDto> GetSuperUserMessageAsync(int id)
    {
        // TEMPORARY LINE FOR TESTING 500 ERROR - DELETE AFTER SCREENSHOT
        throw new Exception("Simulated crash for testing the 500 error handler.");

        // var message = await _repository.GetMessageAsync(id);
        // return new Test500ResponseDto { Id = id, Message = message };
    }
}
