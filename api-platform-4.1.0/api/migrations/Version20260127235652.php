<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260127235652 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE vue_correlation (id INT NOT NULL, code_departement VARCHAR(10) NOT NULL, libelle_commune VARCHAR(100) NOT NULL, type_impot VARCHAR(10) NOT NULL, taux_net DOUBLE PRECISION DEFAULT NULL, produit_net BIGINT DEFAULT NULL, PRIMARY KEY(id))');
        $this->addSql('CREATE TABLE vue_repartition_region (id INT NOT NULL, code_region VARCHAR(10) NOT NULL, libelle_region VARCHAR(100) NOT NULL, type_impot VARCHAR(10) NOT NULL, total_produit BIGINT NOT NULL, PRIMARY KEY(id))');
        $this->addSql('CREATE TABLE vue_serie_temporelle (id INT NOT NULL, code_region VARCHAR(10) NOT NULL, libelle_region VARCHAR(100) NOT NULL, annee INT NOT NULL, type_impot VARCHAR(10) NOT NULL, taux_moyen DOUBLE PRECISION NOT NULL, PRIMARY KEY(id))');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_epci TYPE VARCHAR(255)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP TABLE vue_correlation');
        $this->addSql('DROP TABLE vue_repartition_region');
        $this->addSql('DROP TABLE vue_serie_temporelle');
        $this->addSql('ALTER TABLE impots_locaux ALTER libelle_epci TYPE VARCHAR(80)');
    }
}
