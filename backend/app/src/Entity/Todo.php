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
#[ORM\UniqueConstraint(name: 'todos_user_id_todo_number_key', columns: ['user_id', 'todo_number'])]
#[ORM\Index(
    name: 'todos_active_by_owner_status_number',
    columns: ['user_id', 'completed', 'todo_number'],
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
    public readonly string $id;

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
        #[ORM\Column(name: 'todo_number', type: Types::BIGINT, columnDefinition: 'BIGINT NOT NULL CHECK (todo_number > 0)')]
        public readonly int $number,
        #[ORM\Column(type: Types::TEXT, columnDefinition: 'TEXT NOT NULL CHECK (length(btrim(title)) > 0)')]
        public string $title,
        #[ORM\Column(type: Types::TEXT, nullable: true)]
        public ?string $description,
    ) {
        $this->id = Uuid::v4()->toRfc4122();
        $this->createdAt = new DateTimeImmutable();
    }
}
