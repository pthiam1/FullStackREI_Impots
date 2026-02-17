<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;


#[ORM\Entity]
#[ORM\Table(name: 'impots_locaux')]
#[ApiFilter(SearchFilter::class, properties: ['annee' => 'exact', 'typeImpot' => 'exact', 'codeRegion' => 'exact', 'codeDepartement' => 'exact'])]
#[ApiResource(
    shortName: 'ImpotsLocaux',
    operations: [
        new Get(uriTemplate: '/impots_locaux/{id}'),
        new GetCollection(uriTemplate: '/impots_locaux')
    ],
    normalizationContext: ['groups' => ['vue:read']],
    paginationEnabled: true,
    paginationItemsPerPage: 30,
    paginationMaximumItemsPerPage: 100
)]
class ImpotsLocaux
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    #[Groups(['vue:read'])]
    private ?int $id = null;

    #[ORM\Column(type: 'integer')]
    #[Groups(['vue:read'])]
    private int $annee;

    #[ORM\Column(type: 'string', length: 50)] // Augmenté de 10 à 50 par sécurité
    #[Groups(['vue:read'])]
    private string $typeImpot;

    #[ORM\Column(type: 'string', length: 50, nullable: true)] // Augmenté (certains codes régions sont longs)
    #[Groups(['vue:read'])]
    private ?string $codeRegion = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)] // Augmenté de 100 à 255
    #[Groups(['vue:read'])]
    private ?string $libelleRegion = null;

    #[ORM\Column(type: 'string', length: 50, nullable: true)] // Augmenté de 20 à 50
    #[Groups(['vue:read'])]
    private ?string $codeCommune = null;

    #[ORM\Column(type: 'string', length: 50, nullable: true)] // Augmenté de 10 à 50
    #[Groups(['vue:read'])]
    private ?string $codeDepartement = null;

    #[ORM\Column(type: 'string', length: 100)] // Augmenté de 20 à 100
    #[Groups(['vue:read'])]
    private string $collectivite;

    #[ORM\Column(type: 'float', nullable: true)]
    #[Groups(['vue:read'])]
    private ?float $baseNette = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)] // Augmenté de 100 à 255
    #[Groups(['vue:read'])]
    private ?string $libelleCommune = null;

    #[ORM\Column(type: 'float', nullable: true)]
    #[Groups(['vue:read'])]
    private ?float $tauxNet = null;

    #[ORM\Column(type: 'bigint', nullable: true)]
    #[Groups(['vue:read'])]
    private ?int $produitNet = null;

    #[ORM\Column(type: 'integer', nullable: true)]
    #[Groups(['vue:read'])]
    private ?int $nbArticles = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    #[Groups(['vue:read'])]
    private ?string $codeSirenEpci = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    #[Groups(['vue:read'])]
    private ?string $libelleEpci = null;

    // =====================
    // Getters / Setters
    // =====================

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getAnnee(): int
    {
        return $this->annee;
    }

    public function setAnnee(int $annee): self
    {
        $this->annee = $annee;
        return $this;
    }

    public function getTypeImpot(): string
    {
        return $this->typeImpot;
    }

    public function setTypeImpot(string $typeImpot): self
    {
        $this->typeImpot = $typeImpot;
        return $this;
    }

    public function getCodeRegion(): ?string
    {
        return $this->codeRegion;
    }

    public function setCodeRegion(?string $codeRegion): self
    {
        $this->codeRegion = $codeRegion;
        return $this;
    }

    public function getLibelleRegion(): ?string
    {
        return $this->libelleRegion;
    }

    public function setLibelleRegion(?string $libelleRegion): self
    {
        $this->libelleRegion = $libelleRegion;
        return $this;
    }

    public function getCodeDepartement(): ?string
    {
        return $this->codeDepartement;
    }

    public function setCodeDepartement(?string $codeDepartement): self
    {
        $this->codeDepartement = $codeDepartement;
        return $this;
    }

    public function getCodeCommune(): ?string
    {
        return $this->codeCommune;
    }

    public function setCodeCommune(?string $codeCommune): self
    {
        $this->codeCommune = $codeCommune;
        return $this;
    }

    public function getLibelleCommune(): ?string
    {
        return $this->libelleCommune;
    }

    public function setLibelleCommune(?string $libelleCommune): self
    {
        $this->libelleCommune = $libelleCommune;
        return $this;
    }

    public function getCollectivite(): string
    {
        return $this->collectivite;
    }

    public function setCollectivite(string $collectivite): self
    {
        $this->collectivite = $collectivite;
        return $this;
    }

    public function getBaseNette(): ?float
    {
        return $this->baseNette;
    }

    public function setBaseNette(?float $baseNette): self
    {
        $this->baseNette = $baseNette;
        return $this;
    }

    public function getTauxNet(): ?float
    {
        return $this->tauxNet;
    }

    public function setTauxNet(?float $tauxNet): self
    {
        $this->tauxNet = $tauxNet;
        return $this;
    }

    public function getProduitNet(): ?int
    {
        return $this->produitNet;
    }

    public function setProduitNet(?int $produitNet): self
    {
        $this->produitNet = $produitNet;
        return $this;
    }

    public function getNbArticles(): ?int
    {
        return $this->nbArticles;
    }

    public function setNbArticles(?int $nbArticles): self
    {
        $this->nbArticles = $nbArticles;
        return $this;
    }
    public function getCodeSirenEpci(): ?string
    {
        return $this->codeSirenEpci;
    }

    public function setCodeSirenEpci(?string $codeSirenEpci): self
    {
        $this->codeSirenEpci = $codeSirenEpci;
        return $this;
    }

    public function getLibelleEpci(): ?string
    {
        return $this->libelleEpci;
    }

    public function setLibelleEpci(?string $libelleEpci): self
    {
        $this->libelleEpci = $libelleEpci;
        return $this;
    }
}
