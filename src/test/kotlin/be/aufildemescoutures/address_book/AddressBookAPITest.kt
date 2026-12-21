package be.aufildemescoutures.address_book

import be.aufildemescoutures.OpenApiContract
import be.aufildemescoutures.parcel_composer.address_book.toDto
import io.quarkus.test.junit.QuarkusTest
import io.quarkus.test.security.TestSecurity
import io.restassured.module.kotlin.extensions.Extract
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import jakarta.ws.rs.core.MediaType
import kotlinx.serialization.json.Json
import org.hamcrest.CoreMatchers.`is`
import org.hamcrest.CoreMatchers.nullValue
import org.hamcrest.Matchers.not
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.MethodOrderer
import org.junit.jupiter.api.Order
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.TestMethodOrder
import java.time.Instant

/**
 * Every request and response here also goes through [OpenApiContract.validator], so these tests fail if the
 * API does not behave as the committed spec says (wrong status code, wrong field type, undeclared field...).
 */
@QuarkusTest
@TestSecurity(user = "testUser")
@TestMethodOrder(MethodOrderer.OrderAnnotation::class)
class AddressBookAPITest {

    @Order(1)
    @Test
    fun testEmptyAddresses() {
        Given {
            filter(OpenApiContract.validator)
        } When {
            get("/api/address-book")
        } Then {
            statusCode(200)
            body("size()", `is`(0))
        }
    }

    @Test
    @Order(2)
    fun testAddAddress() {
        // RestAssured uses Gson or Jackson, not kotlinx-serialization: serialize explicitly.
        val newAddress = Json.encodeToString(DummyAddresses.dummyAddress().toDto())
        val before = Instant.now()
        Given {
            filter(OpenApiContract.validator)
            contentType(MediaType.APPLICATION_JSON)
            body(newAddress)
        } When {
            post("/api/address-book")
        } Then {
            statusCode(201)
            body("firstName", `is`("Ronald"))
            body("creationTimestamp", not(nullValue()))
        }

        val listed = Given {
            filter(OpenApiContract.validator)
        } When {
            get("/api/address-book")
        } Then {
            statusCode(200)
            body("size()", `is`(1))
            body("[0].firstName", `is`("Ronald"))
            // Persistence details must not leak into the API
            body("[0].id", nullValue())
            body("[0].addressBook", nullValue())
        } Extract {
            path<String>("[0].creationTimestamp")
        }
        val created = Instant.parse(listed).toEpochMilli()
        assertTrue(created in (before.toEpochMilli() - 1000)..(Instant.now().toEpochMilli() + 1000)) {
            "creationTimestamp $listed is not close to now"
        }
    }
}
