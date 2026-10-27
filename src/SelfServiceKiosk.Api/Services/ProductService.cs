using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using System.IO;

namespace SelfServiceKiosk.Api.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _repository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IWebHostEnvironment _environment; // <-- NEW
    private readonly ILogger<ProductService> _logger;

    public ProductService(
        IProductRepository repository,
        ICategoryRepository categoryRepository,
        IWebHostEnvironment environment, // <-- NEW
        ILogger<ProductService> logger)
    {
        _repository = repository;
        _categoryRepository = categoryRepository;
        _environment = environment; // <-- NEW
        _logger = logger;
    }

    public async Task<(IReadOnlyList<ProductResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? categoryId, bool? isActive, CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        var (items, total) = await _repository.GetPagedAsync(page, pageSize, categoryId, isActive, cancellationToken);
        return (items.Select(Map).ToList(), total);
    }

    public async Task<ProductResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new ProductNotFoundException();

        return Map(product);
    }

    public async Task<ProductResponseDto> CreateAsync(CreateProductRequestDto request, CancellationToken cancellationToken = default)
    {
        await EnsureCategoryExistsAsync(request.CategoryId, cancellationToken);

        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            Price = request.Price,
            StockQuantity = request.StockQuantity,
            ProductImage = request.ProductImage?.Trim() ?? string.Empty,
            CategoryId = request.CategoryId,
            IsActive = true
        };

        await _repository.AddAsync(product, cancellationToken);

        // Re-fetch with Category included so we can return the category name
        var saved = await _repository.GetByIdAsync(product.ProductId, cancellationToken);
        _logger.LogInformation("Created product {ProductId}.", product.ProductId);

        return Map(saved!);
    }

    public async Task<ProductResponseDto> UpdateAsync(int id, UpdateProductRequestDto request, CancellationToken cancellationToken = default)
    {
        var product = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new ProductNotFoundException();

        await EnsureCategoryExistsAsync(request.CategoryId, cancellationToken);

        product.Name = request.Name.Trim();
        product.Description = request.Description?.Trim() ?? string.Empty;
        product.Price = request.Price;
        product.StockQuantity = request.StockQuantity;
        product.ProductImage = request.ProductImage?.Trim() ?? string.Empty;
        product.CategoryId = request.CategoryId;

        await _repository.UpdateAsync(product, cancellationToken);

        var updated = await _repository.GetByIdAsync(product.ProductId, cancellationToken);
        _logger.LogInformation("Updated product {ProductId}.", product.ProductId);

        return Map(updated!);
    }

    public async Task<ProductResponseDto> DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new ProductNotFoundException();

        if (!product.IsActive)
        {
            return Map(product); // idempotent
        }

        product.IsActive = false;
        await _repository.UpdateAsync(product, cancellationToken);
        _logger.LogInformation("Deactivated product {ProductId}.", product.ProductId);

        return Map(product);
    }

    public async Task<ProductResponseDto> ReactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var product = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new ProductNotFoundException();

        if (product.IsActive)
        {
            return Map(product); // idempotent
        }

        product.IsActive = true;
        await _repository.UpdateAsync(product, cancellationToken);
        _logger.LogInformation("Reactivated product {ProductId}.", product.ProductId);

        return Map(product);
    }

    // ========================================================================
    // Browse Catalogue by Category (The Customer-Facing Method)
    // ========================================================================
    public async Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> BrowseCategoryAsync(
        int categoryId, int page, int pageSize, CancellationToken cancellationToken = default)
    {
        // Sanity checks
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;

        // Cap the page size so a user can't request 1,000,000 items and crash the server
        if (pageSize > 50) pageSize = 50;

        // Pass the cleaned-up order to the Repository
        return await _repository.GetCatalogueByCategoryAsync(categoryId, page, pageSize, cancellationToken);
    }

    // ========================================================================
    // NEW: Upload Image Method
    // ========================================================================
    public async Task<string> UploadImageAsync(int productId, IFormFile file, CancellationToken cancellationToken = default)
    {
        // 1. THE BOUNCER: Validate File Type (JPG/PNG only)
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (string.IsNullOrEmpty(extension) || !allowedExtensions.Contains(extension))
        {
            throw new InvalidFileException("Invalid file type. Only JPG and PNG are allowed.");
        }

        // 2. THE BOUNCER: Validate File Size (Max 5MB)
        if (file.Length > 5 * 1024 * 1024) // 5MB in bytes
        {
            throw new InvalidFileException("File size exceeds the 5MB limit.");
        }

        // 3. THE PHOTOGRAPHER: Find the product in the database
        var product = await _repository.GetByIdAsync(productId, cancellationToken)
            ?? throw new ProductNotFoundException();

        // 4. THE SECURITY GUARD: Generate a random file name to prevent Path Traversal!
        // We completely ignore the user's original filename.
        var safeFileName = Guid.NewGuid().ToString() + extension;

        // Find the exact folder path: wwwroot/images
        var uploadsFolder = Path.Combine(_environment.WebRootPath, "images");

        // Ensure the folder actually exists
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var filePath = Path.Combine(uploadsFolder, safeFileName);

        // 5. Save the file to the hard drive
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream, cancellationToken);
        }

        // 6. Update the database with the new URL
        // We save "/images/filename.jpg" so the frontend can use it easily
        product.ProductImage = $"/images/{safeFileName}";
        await _repository.UpdateAsync(product, cancellationToken);

        _logger.LogInformation("Uploaded image for product {ProductId} as {FileName}.", productId, safeFileName);

        return product.ProductImage;
    }

    // ========================================================================
    // PRIVATE HELPERS
    // ========================================================================

    private async Task EnsureCategoryExistsAsync(int categoryId, CancellationToken cancellationToken)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId, cancellationToken);
        if (category is null)
        {
            throw new CategoryNotFoundException();
        }
    }

    private static ProductResponseDto Map(Product product) => new()
    {
        ProductId = product.ProductId,
        Name = product.Name,
        Description = product.Description,
        Price = product.Price,
        StockQuantity = product.StockQuantity,
        ProductImage = product.ProductImage ?? string.Empty,
        CategoryId = product.CategoryId,
        CategoryName = product.Category?.Name ?? string.Empty,
        IsActive = product.IsActive
    };
}
