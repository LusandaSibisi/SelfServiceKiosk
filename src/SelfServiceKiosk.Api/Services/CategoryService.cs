using SelfServiceKiosk.Api.DTOs.Categories;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _repository;
    private readonly ILogger<CategoryService> _logger;

    public CategoryService(ICategoryRepository repository, ILogger<CategoryService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    // FIXED: Added 'string? search = null'
    public async Task<(IReadOnlyList<CategoryResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, bool includeInactive, string? search = null, CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        // FIXED: Passed 'search' to the repository
        var (items, total) = await _repository.GetPagedAsync(page, pageSize, includeInactive, search, cancellationToken);
        var mapped = items.Select(Map).ToList();
        return (mapped, total);
    }

    public async Task<CategoryResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new CategoryNotFoundException();

        return Map(category);
    }

    public async Task<CategoryResponseDto> CreateAsync(CreateCategoryRequestDto request, CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();

        if (await _repository.NameExistsAsync(name, null, cancellationToken))
        {
            throw new CategoryNameAlreadyExistsException();
        }

        var category = new Category { Name = name, IsActive = true };

        await _repository.AddAsync(category, cancellationToken);
        _logger.LogInformation("Created category {CategoryId}.", category.CategoryId);

        return Map(category);
    }

    public async Task<CategoryResponseDto> UpdateAsync(int id, UpdateCategoryRequestDto request, CancellationToken cancellationToken = default)
    {
        var category = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new CategoryNotFoundException();

        var name = request.Name.Trim();

        if (await _repository.NameExistsAsync(name, id, cancellationToken))
        {
            throw new CategoryNameAlreadyExistsException();
        }

        category.Name = name;
        await _repository.UpdateAsync(category, cancellationToken);
        _logger.LogInformation("Updated category {CategoryId}.", category.CategoryId);

        return Map(category);
    }

    public async Task<CategoryResponseDto> DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new CategoryNotFoundException();

        if (!category.IsActive)
        {
            return Map(category); // already deactivated — idempotent
        }

        category.IsActive = false;
        await _repository.UpdateAsync(category, cancellationToken);
        _logger.LogInformation("Deactivated category {CategoryId}.", category.CategoryId);

        return Map(category);
    }

    public async Task<CategoryResponseDto> ReactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new CategoryNotFoundException();

        if (category.IsActive)
        {
            return Map(category); // already active — idempotent
        }

        category.IsActive = true;
        await _repository.UpdateAsync(category, cancellationToken);
        _logger.LogInformation("Reactivated category {CategoryId}.", category.CategoryId);

        return Map(category);
    }

    private static CategoryResponseDto Map(Category category) => new()
    {
        CategoryId = category.CategoryId,
        Name = category.Name,
        IsActive = category.IsActive
    };
}
