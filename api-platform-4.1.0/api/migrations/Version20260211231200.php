<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260211231200 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE impots_locaux ALTER type_impot TYPE VARCHAR(50)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_region TYPE VARCHAR(50)');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_region TYPE VARCHAR(255)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_departement TYPE VARCHAR(50)');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_commune TYPE VARCHAR(255)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_commune TYPE VARCHAR(50)');
        $this->addSql('ALTER TABLE impots_locaux ALTER collectivite TYPE VARCHAR(100)');
        $this->addSql('ALTER TABLE vue_correlation ADD code_commune VARCHAR(20) NOT NULL');
        $this->addSql('ALTER TABLE vue_correlation ADD collectivite VARCHAR(20) NOT NULL');
        $this->addSql('ALTER TABLE vue_correlation ADD annee INT NOT NULL');
        $this->addSql('ALTER TABLE vue_repartition_region ADD annee INT NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE vue_correlation DROP code_commune');
        $this->addSql('ALTER TABLE vue_correlation DROP collectivite');
        $this->addSql('ALTER TABLE vue_correlation DROP annee');
        $this->addSql('ALTER TABLE impots_locaux ALTER type_impot TYPE VARCHAR(10)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_region TYPE VARCHAR(10)');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_region TYPE VARCHAR(100)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_commune TYPE VARCHAR(20)');
        $this->addSql('ALTER TABLE impots_locaux ALTER code_departement TYPE VARCHAR(10)');
        $this->addSql('ALTER TABLE impots_locaux ALTER collectivite TYPE VARCHAR(20)');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_commune TYPE VARCHAR(100)');
        $this->addSql('ALTER TABLE vue_repartition_region DROP annee');
    }
}
