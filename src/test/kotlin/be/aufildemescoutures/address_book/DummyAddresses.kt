package be.aufildemescoutures.address_book

import be.aufildemescoutures.parcel_composer.address_book.Address

object DummyAddresses {
    fun dummyAddress() = Address("123","Ronald McDonald\\n Fast food Street","Ronald","McDonald","Fast food street","12","","Junk Food",156,"ro@mcdo.com")
    fun dummyAddress2() = Address("456","SomeRandomText","Burger","King","Fast food street","34","","Junk Food",156,"burger@king.com")
    fun dummyBelgianAddress() = Address("789","SomeRandomText, boîte 5","Ben","Genlut","rue des remparts", "1", "5", "Bastogne", 6600, null)
}
