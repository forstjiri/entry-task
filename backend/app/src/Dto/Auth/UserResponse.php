<?php

declare(strict_types=1);

namespace App\Dto\Auth;

use OpenApi\Attributes as OA;

final readonly class UserResponse
{
    public function __construct(
        #[OA\Property(format: 'uuid')]
        public string $id,
        public string $username,
    ) {
    }
}
