<?php

declare(strict_types=1);

namespace App\Dto\Auth;

use OpenApi\Attributes as OA;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class CredentialsRequest
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: 64)]
        #[Assert\Regex(pattern: '/\x00/', match: false)]
        public string $username,
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(min: 8, max: 72, countUnit: Assert\Length::COUNT_BYTES)]
        #[Assert\Regex(pattern: '/\x00/', htmlPattern: '', match: false)]
        #[OA\Property(description: '8 to 72 bytes.', format: 'password')]
        public string $password,
    ) {
    }
}
