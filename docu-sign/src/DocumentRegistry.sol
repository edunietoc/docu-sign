// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

// Estructura de datos para documentos
struct Document {
    bytes32 hash;
    uint256 timestamp;
    address signer;
    bytes signature;
    bool exists;
}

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
        require(
            documents[_hash].signer == address(0),
            "Document already exists"
        );
        _;
    }

    modifier documentExists(bytes32 _hash) {
        require(
            documents[_hash].signer != address(0),
            "Document does not exist"
        );
        _;
    }

    // 1. Almacenar documento
    function storeDocumentHash(
        bytes32 _hash,
        uint256 _timestamp,
        bytes memory _signature,
        address _signer
    ) external {
        documents[_hash] = Document(
            _hash,
            _timestamp,
            _signer,
            _signature,
            true
        );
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
        if (document.exists) {
            if (document.signer == _signer) {
                return true;
            }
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
        return documents[_hash].exists;
    }

    // 5. Contar documentos
    function getDocumentCount() external view returns (uint256) {
        return documentCount;
    }

    // 6. Obtener por índice
    function getDocumentHashByIndex(
        uint256 _index
    ) external view returns (bytes32) {
        return documentHashes[_index].hash;
    }
}
