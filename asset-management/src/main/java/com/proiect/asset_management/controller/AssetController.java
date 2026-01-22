package com.proiect.asset_management.controller;

import com.proiect.asset_management.entity.Asset;
import com.proiect.asset_management.service.AssetService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetService assetService;

    public AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    @GetMapping
    public ResponseEntity<List<Asset>> getAllAssets() {
        return new ResponseEntity<>(assetService.findAllAssets(), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<Asset> createAsset(@RequestBody Asset asset) {
        return new ResponseEntity<>(assetService.saveAsset(asset), HttpStatus.CREATED);
    }

    @PutMapping("/{assetId}/assign/{employeeId}")
    public ResponseEntity<Asset> assignAsset(@PathVariable Long assetId, @PathVariable Long employeeId) {
        try {
            return new ResponseEntity<>(assetService.assignAssetToEmployee(assetId, employeeId), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // Endpoint-ul NOU pentru ștergere
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAsset(@PathVariable Long id) {
        assetService.deleteAsset(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Asset> updateAsset(@PathVariable Long id, @RequestBody Asset assetDetails) {
        return new ResponseEntity<>(assetService.updateAsset(id, assetDetails), HttpStatus.OK);
    }
}