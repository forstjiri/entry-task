<?php

namespace App\Repository;

use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @method User|null find($id, $lockMode = null, $lockVersion = null)
 * @method User|null findOneBy(array $criteria, array $orderBy = null)
 * @method User[] findAll()
 * @method User[] findBy(array $criteria, array $orderBy = null, $limit = null, $offset = null)
 */
class UserRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, User::class);
    }

    public function getLastTodoNumberForUpdate(User $owner): int
    {
        return (int) $this->getEntityManager()->getConnection()->createQueryBuilder()
            ->select('last_todo_number')
            ->from('users')
            ->where('id = :id')
            ->setParameter('id', $owner->id)
            ->forUpdate()
            ->fetchOne();
    }
}
