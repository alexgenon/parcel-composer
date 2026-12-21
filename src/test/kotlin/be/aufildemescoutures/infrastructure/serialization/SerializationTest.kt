package be.aufildemescoutures.infrastructure.serialization

import be.aufildemescoutures.address_book.DummyAddresses
import be.aufildemescoutures.parcel_composer.address_book.AddressDto
import be.aufildemescoutures.parcel_composer.address_book.toDto
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.encodeToJsonElement
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNull
import org.junit.jupiter.api.Test
import kotlin.time.Instant

class AddressSerializationTest {

    @Test
    fun instantIsSerializedAsIso8601() {
        val dto = DummyAddresses.dummyAddress().toDto().copy(creationTimestamp = Instant.parse("2026-12-20T10:15:30.123Z"))
        val json = Json.encodeToJsonElement(dto).jsonObject

        assertEquals("2026-12-20T10:15:30.123Z", json["creationTimestamp"]!!.jsonPrimitive.content)
        assertEquals(dto, Json.decodeFromString<AddressDto>(json.toString()))
    }

    @Test
    fun acceptAddressWithoutOptionalFields() {
        val json = Json.encodeToJsonElement(DummyAddresses.dummyAddress2().toDto()).jsonObject - "creationTimestamp" - "email"
        val dto = Json.decodeFromString<AddressDto>(Json.encodeToString(json))

        assertEquals(DummyAddresses.dummyAddress2().businessId, dto.businessId)
        assertNull(dto.creationTimestamp)
        assertNull(dto.email)
    }
}
