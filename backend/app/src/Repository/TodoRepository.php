<?php

namespace App\Repository;

use App\Entity\Todo;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @method Todo|null find($id, $lockMode = null, $lockVersion = null)
 * @method Todo|null findOneBy(array $criteria, array $orderBy = null)
 * @method Todo[] findAll()
 * @method Todo[] findBy(array $criteria, array $orderBy = null, $limit = null, $offset = null)
 */
class TodoRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Todo::class);
    }

    /** @return list<Todo> */
    public function listActive(User $owner): array
    {
        return $this->findBy(['owner' => $owner, 'deletedAt' => null], ['createdAt' => 'ASC', 'id' => 'ASC']);
    }

    public function findActive(User $owner, string $key, LockMode $lock = LockMode::NONE): ?Todo
    {
        return $this->createQueryBuilder('todo')
            ->where('todo.key = :key')
            ->andWhere('todo.owner = :owner')
            ->andWhere('todo.deletedAt IS NULL')
            ->setParameter('key', $key)
            ->setParameter('owner', $owner)
            ->getQuery()
            ->setLockMode($lock)
            ->getOneOrNullResult();
    }
}
