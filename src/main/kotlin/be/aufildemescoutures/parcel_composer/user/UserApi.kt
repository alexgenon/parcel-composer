package be.aufildemescoutures.parcel_composer.user

import io.quarkus.security.Authenticated
import io.quarkus.security.identity.SecurityIdentity
import org.eclipse.microprofile.jwt.JsonWebToken
import javax.inject.Inject
import javax.ws.rs.GET
import javax.ws.rs.Path
import javax.ws.rs.Produces
import javax.ws.rs.core.MediaType

@kotlinx.serialization.Serializable
data class UserInfo(val name: String?, val givenName: String?, val email: String?)

@Path("user")
@Authenticated
class UserApi {
    @Inject
    lateinit var securityIdentity: SecurityIdentity

    @GET
    @Path("me")
    @Produces(MediaType.APPLICATION_JSON)
    fun me(): UserInfo {
        val principal = securityIdentity.principal
        val jwt = principal as? JsonWebToken
        return UserInfo(
            name = jwt?.getClaim<String>("name") ?: principal.name,
            givenName = jwt?.getClaim<String>("given_name"),
            email = jwt?.getClaim<String>("email")
        )
    }
}
