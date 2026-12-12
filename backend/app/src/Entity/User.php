<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(name: 'users')]
#[ORM\UniqueConstraint(name: 'users_username_key', columns: ['username'])]
final class User
{
    #[ORM\Id]
    #[ORM\Column(
        type: Types::GUID,
        columnDefinition: 'UUID DEFAULT gen_random_uuid() NOT NULL',
        options: ['default' => 'gen_random_uuid()'],
    )]
    public readonly string $id;

    #[ORM\Column(
        name: 'last_todo_number',
        type: Types::BIGINT,
        columnDefinition: 'BIGINT DEFAULT 0 NOT NULL CHECK (last_todo_number >= 0)',
        options: ['default' => 0],
    )]
    public int $lastTodoNumber = 0;

    public function __construct(
        #[ORM\Column(type: Types::TEXT)]
        public readonly string $username,
        #[ORM\Column(name: 'password_hash', type: Types::TEXT)]
        public readonly string $passwordHash,
    ) {
        $this->id = Uuid::v4()->toRfc4122();
    }
}
