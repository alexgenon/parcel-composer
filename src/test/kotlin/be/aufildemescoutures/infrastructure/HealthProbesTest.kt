package be.aufildemescoutures.infrastructure

import io.quarkus.test.junit.QuarkusTest
import io.restassured.RestAssured.given
import org.junit.jupiter.api.Test

@QuarkusTest
class HealthProbesTest {
    @Test
    fun `liveness probe does not require auth`() {
        given().`when`().get("/q/health/live").then().statusCode(200)
    }

    @Test
    fun `readiness probe does not require auth`() {
        given().`when`().get("/q/health/ready").then().statusCode(200)
    }
}
