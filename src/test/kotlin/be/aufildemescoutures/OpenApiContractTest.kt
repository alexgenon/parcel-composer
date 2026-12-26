package be.aufildemescoutures

import io.quarkus.test.junit.QuarkusTest
import io.quarkus.test.security.TestSecurity
import io.restassured.RestAssured.given
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test

/**
 * Snapshot test: the spec generated from the code must equal the committed src/main/openapi/openapi.yaml.
 * A failure means the API changed. If that is intended, regenerate the snapshot, review the diff
 * (it is the API change your reviewers will see), and regenerate the frontend types:
 *
 *   UPDATE_OPENAPI_CONTRACT=true ./gradlew test --tests "be.aufildemescoutures.OpenApiContractTest"
 *   cd src/main/webui && npm run gen:api
 */
@QuarkusTest
// /q/openapi sits behind the global "authenticated" policy, like the API it describes
@TestSecurity(user = "testUser")
class OpenApiContractTest {
    @Test
    fun generatedSpecMatchesCommittedContract() {
        // No redirect following: an auth problem must fail here, not save Google's login page as "the spec"
        val generated = given().redirects().follow(false)
            .get("/q/openapi").then().statusCode(200).contentType("application/yaml").extract().asString()
        if (System.getenv("UPDATE_OPENAPI_CONTRACT") == "true") {
            OpenApiContract.specFile.writeText(generated)
        }
        assertEquals(
            OpenApiContract.specFile.takeIf { it.exists() }?.readText(), generated,
            "The API contract changed: see OpenApiContractTest's KDoc to update src/main/openapi/openapi.yaml",
        )
    }
}
