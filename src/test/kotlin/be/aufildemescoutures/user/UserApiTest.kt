package be.aufildemescoutures.user

import io.quarkus.test.junit.QuarkusTest
import io.quarkus.test.security.TestSecurity
import io.restassured.module.kotlin.extensions.Given
import io.restassured.module.kotlin.extensions.Then
import io.restassured.module.kotlin.extensions.When
import org.hamcrest.CoreMatchers.`is`
import org.hamcrest.CoreMatchers.startsWith
import org.junit.jupiter.api.Test

@QuarkusTest
class UserApiTest {
    @Test
    @TestSecurity(user = "testUser")
    fun meReturnsName() {
        When { get("/api/user/me") } Then {
            statusCode(200)
            body("name", `is`("testUser"))
        }
    }

    @Test
    fun browserWithoutSessionIsRedirectedToGoogle() {
        Given { redirects().follow(false) } When { get("/api/user/me") } Then {
            statusCode(302)
            header("Location", startsWith("https://accounts.google.com/"))
        }
    }

    @Test
    fun javascriptClientWithoutSessionGets499() {
        Given {
            redirects().follow(false)
            header("X-Requested-With", "JavaScript")
        } When { get("/api/user/me") } Then {
            statusCode(499)
            header("WWW-Authenticate", `is`("OIDC"))
        }
    }
}
