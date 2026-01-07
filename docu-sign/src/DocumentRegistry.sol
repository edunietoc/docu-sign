// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

// Estructura de datos para documentos
struct Document {
    bytes32 hash;
    uint256 timestamp;
    address signer;
    bytes signature;
}
// NOTE: We removed 'bool exists' to save gas (approx 20k per store).
// Instead, we check if 'signer != address(0)' to determine existence.

// Eventos
event DocumentStored(
    bytes32 indexed hash,
    address indexed signer,
    uint256 timestamp,
    bytes signature
);
event DocumentVerified(
    bytes32 indexed hash,
    address indexed signer,
    bool isValid
);

contract DocumentRegistry {
    mapping(bytes32 => Document) documents;
    uint256 documentCount;
    bytes32[] documentHashes;

    // Modificadores

    modifier documentNotExists(bytes32 _hash) {
        _documentNotExists(_hash);
        _;
    }

    // NOTE: Helper function for modifier to reduce contract size.
    // Checks that the document has NOT been stored yet (signer must be 0x0).
    function _documentNotExists(bytes32 _hash) internal view {
        require(
            documents[_hash].signer == address(0),
            "Document already exists"
        );
    }

    modifier documentExists(bytes32 _hash) {
        _documentExists(_hash);
        _;
    }

    function _documentExists(bytes32 _hash) internal view {
        require(
            documents[_hash].signer != address(0),
            "Document does not exist"
        );
    }

    // 1. Almacenar documento
    function storeDocumentHash(
        bytes32 _hash,
        uint256 _timestamp,
        bytes memory _signature,
        address _signer
    ) external documentNotExists(_hash) {
        documents[_hash] = Document(_hash, _timestamp, _signer, _signature);
        documentCount++;
        documentHashes.push(_hash);
        emit DocumentStored(_hash, _signer, _timestamp, _signature);
    }

    // 2. Verificar documento
    function verifyDocument(
        bytes32 _hash,
        address _signer,
        bytes memory _signature
    ) external view documentExists(_hash) returns (bool) {
        Document memory document = documents[_hash];
        if (
            document.signer == _signer &&
            keccak256(document.signature) == keccak256(_signature)
        ) {
            return true;
        }
        return false;
    }

    // 3. Obtener información
    function getDocumentInfo(
        bytes32 _hash
    ) external view returns (Document memory) {
        return documents[_hash];
    }

    // 4. Verificar si existe
    function isDocumentStored(bytes32 _hash) external view returns (bool) {
        return documents[_hash].signer != address(0);
    }

    // 5. Contar documentos
    function getDocumentCount() external view returns (uint256) {
        return documentCount;
    }

    // 6. Obtener por índice
    function getDocumentHashByIndex(
        uint256 _index
    ) external view returns (bytes32) {
        return documentHashes[_index];
    }
}
