package be.aufildemescoutures.parcel_composer.address_book

import be.aufildemescoutures.parcel_composer.user.UserId
import io.quarkus.security.Authenticated
import io.quarkus.security.identity.SecurityIdentity
import org.jboss.logging.Logger
import jakarta.enterprise.inject.Default
import jakarta.inject.Inject
import jakarta.ws.rs.DELETE
import jakarta.ws.rs.GET
import jakarta.ws.rs.POST
import jakarta.ws.rs.Path
import jakarta.ws.rs.PathParam
import jakarta.ws.rs.Produces
import jakarta.ws.rs.core.MediaType

@Path("/address-book")
@Authenticated
class AddressBookApi {
    private val LOG = Logger.getLogger(javaClass)

    @Inject
    lateinit var securityIdentity: SecurityIdentity

    @Inject
    @field:Default
    lateinit var addressService: AddressBookService

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    fun getAllAddresses():Set<Address> = addressService.getAllAddresses(getUserId())

    @POST
    fun newAddress(address: Address) = addressService.newAddress(getUserId(),address)

    @DELETE
    @Path("{id}")
    fun removeAddress(@PathParam("id") businessId:String) = addressService.removeAddress(getUserId(),businessId)

    private fun getUserId() = UserId(securityIdentity.principal.name)
}
