// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Test} from "forge-std/Test.sol";
import {DocumentRegistry, Document} from "../src/DocumentRegistry.sol";

contract DocumentRegistryTest is Test {
    DocumentRegistry public instance;

    address public signer1 = address(0x1);
    address public signer2 = address(0x2);

    bytes32 public testHash1 = keccak256("test document 1");
    bytes32 public testHash2 = keccak256("test document 2");

    bytes public testSignature1 = hex"1234567890abcdef";
    bytes public testSignature2 = hex"abcdef1234567890";

    uint256 public testTimestamp = 1704067200; // 2024-01-01 00:00:00

    function setUp() public {
        instance = new DocumentRegistry();
    }

    // Test 1: Almacenar documento correctamente
    function testStoreDocumentHash() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        // Verificar que se almacenó correctamente
        Document memory doc = instance.getDocumentInfo(testHash1);
        assertEq(doc.hash, testHash1);
        assertEq(doc.timestamp, testTimestamp);
        assertEq(doc.signer, signer1);
        assertEq(doc.signature, testSignature1);

        // Verificar que el contador aumentó
        assertEq(instance.getDocumentCount(), 1);
    }

    // Test 2: Verificar emisión de evento
    function testStoreDocumentHashEmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit DocumentStored(testHash1, signer1, testTimestamp, testSignature1);

        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );
    }

    // Test 3: Rechazar documentos duplicados
    function testCannotStoreDuplicateDocument() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        vm.expectRevert("Document already exists");
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );
    }

    // Test 4: Verificar documento existente con datos correctos
    function testVerifyDocumentValid() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        bool isValid = instance.verifyDocument(
            testHash1,
            signer1,
            testSignature1
        );
        assertTrue(isValid);
    }

    // Test 5: Rechazar verificación con firmante incorrecto
    function testVerifyDocumentInvalidSigner() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        bool isValid = instance.verifyDocument(
            testHash1,
            signer2,
            testSignature1
        );
        assertFalse(isValid);
    }

    // Test 6: Rechazar verificación con firma incorrecta
    function testVerifyDocumentInvalidSignature() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        bool isValid = instance.verifyDocument(
            testHash1,
            signer1,
            testSignature2
        );
        assertFalse(isValid);
    }

    // Test 7: Obtener información correcta
    function testGetDocumentInfo() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        Document memory doc = instance.getDocumentInfo(testHash1);
        assertEq(doc.hash, testHash1);
        assertEq(doc.timestamp, testTimestamp);
        assertEq(doc.signer, signer1);
        assertEq(doc.signature, testSignature1);
    }

    // Test 8: Verificar si documento existe
    function testIsDocumentStored() public {
        assertFalse(instance.isDocumentStored(testHash1));

        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        assertTrue(instance.isDocumentStored(testHash1));
    }

    // Test 9: Contar documentos correctamente
    function testGetDocumentCount() public {
        assertEq(instance.getDocumentCount(), 0);

        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );
        assertEq(instance.getDocumentCount(), 1);

        instance.storeDocumentHash(
            testHash2,
            testTimestamp,
            testSignature2,
            signer2
        );
        assertEq(instance.getDocumentCount(), 2);
    }

    // Test 10: Iterar por índice
    function testGetDocumentHashByIndex() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );
        instance.storeDocumentHash(
            testHash2,
            testTimestamp,
            testSignature2,
            signer2
        );

        assertEq(instance.getDocumentHashByIndex(0), testHash1);
        assertEq(instance.getDocumentHashByIndex(1), testHash2);
    }

    // Test 11: Rechazar índice inválido
    function testGetDocumentHashByIndexRevertsOnInvalidIndex() public {
        instance.storeDocumentHash(
            testHash1,
            testTimestamp,
            testSignature1,
            signer1
        );

        vm.expectRevert();
        instance.getDocumentHashByIndex(1);
    }
}

// Eventos necesarios para los tests
event DocumentStored(
    bytes32 indexed hash,
    address indexed signer,
    uint256 timestamp,
    bytes signature
);
