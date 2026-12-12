<?php

declare(strict_types=1);

namespace App\Dto\Todo;

use OpenApi\Attributes as OA;

#[OA\Schema(required: ['title'], additionalProperties: false)]
final readonly class CreateTodoRequest
{
    public function __construct(
        #[OA\Property(minLength: 1)]
        public string $title,
        #[OA\Property(nullable: true)]
        public ?string $description = null,
    ) {
    }
}
