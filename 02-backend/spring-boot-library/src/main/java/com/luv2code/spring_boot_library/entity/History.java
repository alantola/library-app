package com.luv2code.spring_boot_library.entity;

import jakarta.persistence.*;
import lombok.Data;
@Data
@Entity
@Table(name = "History")
public class History {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "user_email")
    private String userEmail;

    @Column(name = "checkout_date")
    private String checkoutDate;

    @Column(name = "returned_date")
    private String returnedDate;

    @Column(name = "title")
    private String title;

    @Column(name = "author")
    private String author;

    // APLICAMOS EL ARREGLO DE TAMAÑO AQUÍ
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    // APLICAMOS EL ARREGLO DE TAMAÑO PARA LA IMAGEN AQUÍ TAMBIÉN
    @Column(name = "img", columnDefinition = "MEDIUMTEXT")
    private String img;

    // Constructor vacío (Requerido por JPA)
    public History() {}

    // Constructor con argumentos
    public History(String userEmail, String checkoutDate, String returnedDate, String title,
                   String author, String description, String img) {
        this.userEmail = userEmail;
        this.checkoutDate = checkoutDate;
        this.returnedDate = returnedDate;
        this.title = title;
        this.author = author;
        this.description = description;
        this.img = img;
    }
}
