<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: 'users')]
#[ORM\UniqueConstraint(name: 'users_username_key', columns: ['username'])]
final class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\Column(
        type: Types::GUID,
        options: ['default' => 'gen_random_uuid()'],
        columnDefinition: 'UUID DEFAULT gen_random_uuid() NOT NULL',
    )]
    public readonly string $id;

    #[ORM\Column(
        name: 'last_todo_number',
        type: Types::BIGINT,
        options: ['default' => 0],
        columnDefinition: 'BIGINT DEFAULT 0 NOT NULL CHECK (last_todo_number >= 0)',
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

    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    public function getRoles(): array
    {
        return ['ROLE_USER'];
    }

    public function getPassword(): string
    {
        return $this->passwordHash;
    }

    public function __serialize(): array
    {
        return [
            'id' => $this->id,
            'username' => $this->username,
            // Symfony can detect password changes without storing the password hash in the session.
            'passwordHash' => hash('crc32c', $this->passwordHash),
        ];
    }
}
