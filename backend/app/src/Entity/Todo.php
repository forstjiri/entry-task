<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\TodoRepository;
use DateTimeImmutable;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: TodoRepository::class)]
#[ORM\Table(name: 'todos')]
#[ORM\UniqueConstraint(name: 'todos_user_id_task_key_key', columns: ['user_id', 'task_key'])]
#[ORM\Index(
    name: 'todos_active_by_owner_creation',
    columns: ['user_id', 'created_at', 'id'],
    options: ['where' => '(deleted_at IS NULL)'],
)]
final class Todo
{
    #[ORM\Id]
    #[ORM\Column(
        type: Types::GUID,
        options: ['default' => 'gen_random_uuid()'],
        columnDefinition: 'UUID DEFAULT gen_random_uuid() NOT NULL',
    )]
    public readonly string $id; // todo je správně id místo uuid?

    #[ORM\Column(options: ['default' => false])]
    public bool $completed = false;

    #[ORM\Column(
        name: 'created_at',
        type: Types::DATETIMETZ_IMMUTABLE,
        options: ['default' => 'now()'],
        columnDefinition: 'TIMESTAMPTZ DEFAULT now() NOT NULL',
    )]
    public readonly DateTimeImmutable $createdAt;

    #[ORM\Column(name: 'deleted_at', type: Types::DATETIMETZ_IMMUTABLE, nullable: true, columnDefinition: 'TIMESTAMPTZ')]
    public ?DateTimeImmutable $deletedAt = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, columnDefinition: 'UUID NOT NULL', options: ['default' => null])]
        public readonly User $owner,
        #[ORM\Column(name: 'task_key', type: Types::TEXT)]
        public readonly string $key,
        #[ORM\Column(type: Types::TEXT, columnDefinition: 'TEXT NOT NULL CHECK (length(btrim(title)) > 0)')]
        public string $title,
        #[ORM\Column(type: Types::TEXT, nullable: true)]
        public ?string $description,
    ) {
        $this->id = Uuid::v4()->toRfc4122();
        $this->createdAt = new DateTimeImmutable();
    }

    /** @param array{title?: string, description?: ?string, completed?: bool} $changes */
    public function edit(array $changes): void
    {
        $this->title = $changes['title'] ?? $this->title;
        $this->completed = $changes['completed'] ?? $this->completed;
        if (array_key_exists('description', $changes)) {
            $this->description = $changes['description'];
        }
    }

    public function delete(): void
    {
        $this->deletedAt = new DateTimeImmutable();
    }
}
