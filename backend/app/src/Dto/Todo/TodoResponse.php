<?php

declare(strict_types=1);

namespace App\Dto\Todo;

use App\Entity\Todo;
use OpenApi\Attributes as OA;

#[OA\Schema(required: ['key', 'title', 'description', 'completed', 'createdAt'])]
final readonly class TodoResponse
{
    public function __construct(
        #[OA\Property(example: 'ZEN00001')]
        public string $key,
        public string $title,
        public ?string $description,
        public bool $completed,
        #[OA\Property(format: 'date-time')]
        public string $createdAt,
    ) {
    }

    public static function fromTodo(Todo $todo): self
    {
        return new self(
            $todo->key,
            $todo->title,
            $todo->description,
            $todo->completed,
            $todo->createdAt->format(DATE_ATOM),
        );
    }
}
