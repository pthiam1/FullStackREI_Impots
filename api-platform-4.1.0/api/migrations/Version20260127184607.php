<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260127184607 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE impots_locaux ADD code_commune VARCHAR(10) DEFAULT NULL');
        $this->addSql('ALTER TABLE impots_locaux ADD collectivite VARCHAR(20) NOT NULL');
        $this->addSql('ALTER TABLE impots_locaux ADD base_nette DOUBLE PRECISION DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE impots_locaux DROP code_commune');
        $this->addSql('ALTER TABLE impots_locaux DROP collectivite');
        $this->addSql('ALTER TABLE impots_locaux DROP base_nette');
    }
}
