package com.proiect.asset_management.service;

import com.proiect.asset_management.entity.Asset;
import com.proiect.asset_management.entity.Employee;
import com.proiect.asset_management.repository.AssetRepository;
import com.proiect.asset_management.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AssetService {

    private final AssetRepository assetRepository;
    private final EmployeeRepository employeeRepository;

    public AssetService(AssetRepository assetRepository, EmployeeRepository employeeRepository) {
        this.assetRepository = assetRepository;
        this.employeeRepository = employeeRepository;
    }

    public List<Asset> findAllAssets() {
        return assetRepository.findAll();
    }

    public Asset saveAsset(Asset asset) {
        if (asset.getSerialNumber() != null) {
            asset.setSerialNumber(asset.getSerialNumber().toUpperCase());
        }
        return assetRepository.save(asset);
    }

    public Optional<Asset> findAssetById(Long id) {
        return assetRepository.findById(id);
    }

    // --- ACEASTA ESTE METODA CARE ÎȚI LIPSEA ---
    public void deleteAsset(Long id) {
        assetRepository.deleteById(id);
    }

    public Asset assignAssetToEmployee(Long assetId, Long employeeId) {
        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        asset.setAssignedTo(employee);
        asset.setStatus("ASSIGNED");

        return assetRepository.save(asset);
    }

    /**
     * Updates an existing asset's details.
     */
    public Asset updateAsset(Long id, Asset assetDetails) {
        return assetRepository.findById(id).map(asset -> {
            asset.setName(assetDetails.getName());
            asset.setSerialNumber(assetDetails.getSerialNumber().toUpperCase());
            asset.setPurchaseDate(assetDetails.getPurchaseDate());
            asset.setCategory(assetDetails.getCategory());
            asset.setPrice(assetDetails.getPrice());
            return assetRepository.save(asset);
        }).orElseThrow(() -> new RuntimeException("Asset not found with id " + id));
    }


}